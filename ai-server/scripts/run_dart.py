import asyncio
import os
import sys
from loguru import logger

# 상위 디렉토리를 path에 추가하여 app 패키지를 찾을 수 있게 함
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.services.dart_client import enrich_and_save_ipo_from_dart

if __name__ == "__main__":
    logger.info("=== DART API 보완 적재 시작 ===")
    
    # only_null=True가 기본값이므로 안전하게 빈(NULL) 데이터만 채워넣습니다!
    result = enrich_and_save_ipo_from_dart(only_null=True, delay_sec=0.2)
    
    logger.info(f"=== DART API 완료 ===")
    logger.info(f"업데이트 내역: {result}")
    
    sys.exit(0)
