import asyncio
import os
import sys
from sqlalchemy import text

# 상위 디렉토리를 path에 추가하여 app 패키지를 찾을 수 있게 함
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.core.database import async_session_factory

brokers = [
    ('KB증권', '218', 'https://www.kbsec.com/'),
    ('미래에셋증권', '238', 'https://securities.miraeasset.com/'),
    ('삼성증권', '240', 'https://www.samsungpop.com/'),
    ('한국투자증권', '243', 'https://www.truefriend.com/'),
    ('NH투자증권', '247', 'https://www.nhqv.com/'),
    ('교보증권', '261', 'https://www.iprovest.com/'),
    ('키움증권', '264', 'https://www.kiwoom.com/'),
    ('대신증권', '267', 'https://www.daishin.com/'),
    ('하나증권', '270', 'https://www.hanaw.com/'),
    ('신한투자증권', '278', 'https://www.shinhansec.com/'),
    ('유진투자증권', '280', 'https://www.eugenefn.com/'),
    ('메리츠증권', '287', 'https://home.imeritz.com/'),
    ('부국증권', '290', 'https://www.bookook.co.kr/'),
    ('신영증권', '291', 'https://www.shinyoung.com/'),
    ('SK증권', '266', 'https://www.sks.co.kr/'),
    ('한화투자증권', '269', 'https://www.hanwhawm.com/'),
    ('현대차증권', '263', 'https://www.hmsec.com/'),
    ('DB금융투자', '279', 'https://www.db-fi.com/'),
    ('LS증권', '294', 'https://www.ls-sec.co.kr/'),
    ('IBK투자증권', '225', 'https://www.ibks.com/'),
    ('다올투자증권', '227', 'https://www.daolsecurities.com/'),
    ('하이투자증권', '262', 'https://www.hi-ib.com/'),
    ('유안타증권', '209', 'https://www.myasset.com/')
]

async def seed_brokers():
    async with async_session_factory() as session:
        for name, code, address in brokers:
            res = await session.execute(text("SELECT broker_id FROM broker WHERE broker_code = :code"), {"code": code})
            row = res.fetchone()
            if row:
                await session.execute(
                    text("UPDATE broker SET broker_address = :addr, broker_name = :name WHERE broker_code = :code"),
                    {"addr": address, "name": name, "code": code}
                )
            else:
                await session.execute(
                    text("INSERT INTO broker (broker_name, broker_code, broker_address) VALUES (:name, :code, :address)"),
                    {"name": name, "code": code, "address": address}
                )
        await session.commit()
        
        # 확인
        result = await session.execute(text("SELECT broker_name FROM broker LIMIT 3"))
        print("Inserted brokers:", [row[0] for row in result])

if __name__ == "__main__":
    asyncio.run(seed_brokers())
