import os
from datetime import datetime, timedelta
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from passlib.context import CryptContext
from dotenv import load_dotenv

load_dotenv()

SECRET_KEY = os.getenv("JWT_SECRET_KEY", "dev_secret_change_me")
ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")
EXPIRE_MINUTES = int(os.getenv("JWT_EXPIRE_MINUTES", "120"))

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="admin/login")
customer_oauth2_scheme = OAuth2PasswordBearer(tokenUrl="customer/login", auto_error=False)


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)


def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


class CurrentUser:
    def __init__(self, username: str, role: str):
        self.username = username
        self.role = role


def get_current_user(token: str = Depends(oauth2_scheme)) -> CurrentUser:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        role: str = payload.get("role", "staff")
        if username is None:
            raise credentials_exception
        return CurrentUser(username=username, role=role)
    except JWTError:
        raise credentials_exception


# Backwards-compatible alias: any signed-in user (admin or staff).
def get_current_admin(token: str = Depends(oauth2_scheme)) -> str:
    return get_current_user(token).username


def require_admin(user: CurrentUser = Depends(get_current_user)) -> CurrentUser:
    if user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required",
        )
    return user


# ---------- Customer auth ----------
# Kept entirely separate from the admin/staff `users` table and JWTs above,
# so a customer token can never be used to reach an /admin/* route (and vice
# versa) — the "sub" claim namespaces differently (customer id vs username)
# and `type` is checked explicitly below.

class CurrentCustomer:
    def __init__(self, customer_id: int):
        self.customer_id = customer_id


def create_customer_token(customer_id: int) -> str:
    return create_access_token({"sub": str(customer_id), "type": "customer"})


def get_current_customer(
    token: str = Depends(customer_oauth2_scheme),
) -> CurrentCustomer:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Please log in to continue",
        headers={"WWW-Authenticate": "Bearer"},
    )
    if not token:
        raise credentials_exception
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        if payload.get("type") != "customer":
            raise credentials_exception
        customer_id = payload.get("sub")
        if customer_id is None:
            raise credentials_exception
        return CurrentCustomer(customer_id=int(customer_id))
    except JWTError:
        raise credentials_exception
