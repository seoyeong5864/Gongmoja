from datetime import datetime
from enum import Enum as PyEnum

from sqlalchemy import BigInteger, Boolean, DateTime, Enum, ForeignKey, Integer, Numeric, SmallInteger, String, Text
from sqlalchemy.dialects.mysql import JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class IpoStatus(str, PyEnum):
    SCHEDULED = "SCHEDULED"
    IN_PROGRESS = "IN_PROGRESS"
    COMPLETED = "COMPLETED"
    CANCELED = "CANCELED"


class Broker(Base):
    __tablename__ = "broker"

    broker_id: Mapped[int] = mapped_column(SmallInteger, primary_key=True, autoincrement=True)
    broker_name: Mapped[str] = mapped_column(String(10), nullable=False)
    broker_code: Mapped[str] = mapped_column(String(5), nullable=False, unique=True)
    broker_address: Mapped[str] = mapped_column(String(500), nullable=False)

    ipo_brokers: Mapped[list["IpoBroker"]] = relationship("IpoBroker", back_populates="broker")


class Company(Base):
    __tablename__ = "company"

    company_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    company_name: Mapped[str] = mapped_column(String(100), nullable=False)
    stock_code: Mapped[str] = mapped_column(String(10), nullable=False, unique=True)
    sector: Mapped[str] = mapped_column(String(50), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, nullable=False, default=datetime.utcnow)

    ipos: Mapped[list["Ipo"]] = relationship("Ipo", back_populates="company")
    finances: Mapped[list["CompanyFinance"]] = relationship("CompanyFinance", back_populates="company")


class Ipo(Base):
    __tablename__ = "ipo"

    ipo_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    company_id: Mapped[int] = mapped_column(Integer, ForeignKey("company.company_id"), nullable=False)
    df_start_dt: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    df_end_dt: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    sub_start_dt: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    sub_end_dt: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    refund_dt: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    listing_dt: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    hope_price_min: Mapped[int | None] = mapped_column(Integer, nullable=True)
    hope_price_max: Mapped[int | None] = mapped_column(Integer, nullable=True)
    final_price: Mapped[int | None] = mapped_column(Integer, nullable=True)
    total_shares: Mapped[int | None] = mapped_column(BigInteger, nullable=True)
    total_amount: Mapped[int | None] = mapped_column(BigInteger, nullable=True)
    min_sub_qty: Mapped[int | None] = mapped_column(Integer, nullable=True)
    min_margin_amt: Mapped[int | None] = mapped_column(Integer, nullable=True)
    initial_open_price: Mapped[int | None] = mapped_column(Integer, nullable=True)
    initial_high_price: Mapped[int | None] = mapped_column(Integer, nullable=True)
    initial_close_price: Mapped[int | None] = mapped_column(Integer, nullable=True)
    put_back_option: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    inst_part_cnt: Mapped[int | None] = mapped_column(Integer, nullable=True)
    inst_comp_rate: Mapped[float | None] = mapped_column(Numeric(8, 2), nullable=True)
    pledge_rate: Mapped[float | None] = mapped_column(Numeric(5, 2), nullable=True)
    circulating_rate: Mapped[float | None] = mapped_column(Numeric(5, 2), nullable=True)
    old_share_ratio: Mapped[float | None] = mapped_column(Numeric(5, 2), nullable=True)
    status: Mapped[IpoStatus] = mapped_column(
        Enum(IpoStatus), nullable=False, default=IpoStatus.SCHEDULED
    )
    created_at: Mapped[datetime] = mapped_column(DateTime, nullable=False, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow
    )

    company: Mapped["Company"] = relationship("Company", back_populates="ipos")
    ipo_brokers: Mapped[list["IpoBroker"]] = relationship("IpoBroker", back_populates="ipo")


class IpoBroker(Base):
    __tablename__ = "ipo_broker"

    ipo_broker_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    ipo_id: Mapped[int] = mapped_column(Integer, ForeignKey("ipo.ipo_id"), nullable=False)
    broker_id: Mapped[int] = mapped_column(SmallInteger, ForeignKey("broker.broker_id"), nullable=False)
    allocated_qty: Mapped[int | None] = mapped_column(Integer, nullable=True)
    predict_rate: Mapped[float | None] = mapped_column(Numeric(8, 2), nullable=True)
    real_time_rate: Mapped[float | None] = mapped_column(Numeric(8, 2), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, nullable=False, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow
    )

    ipo: Mapped["Ipo"] = relationship("Ipo", back_populates="ipo_brokers")
    broker: Mapped["Broker"] = relationship("Broker", back_populates="ipo_brokers")


class CompanyFinance(Base):
    __tablename__ = "company_finance"

    finance_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    company_id: Mapped[int] = mapped_column(Integer, ForeignKey("company.company_id"), nullable=False)
    base_year: Mapped[int] = mapped_column(Integer, nullable=False)
    revenue: Mapped[int] = mapped_column(BigInteger, nullable=False)
    op_profit: Mapped[int] = mapped_column(BigInteger, nullable=False)
    net_income: Mapped[int] = mapped_column(BigInteger, nullable=False)

    company: Mapped["Company"] = relationship("Company", back_populates="finances")


class IpoAnalysis(Base):
    __tablename__ = "ipo_analysis"

    ipo_id: Mapped[int] = mapped_column(Integer, ForeignKey("ipo.ipo_id"), primary_key=True)
    prospectus_sum: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    finance_summary: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    ai_rating: Mapped[str | None] = mapped_column(String(10), nullable=True)
    predict_revenue: Mapped[int | None] = mapped_column(Integer, nullable=True)
    risk_factors: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, nullable=False, default=datetime.utcnow)

    ipo: Mapped["Ipo"] = relationship("Ipo")


