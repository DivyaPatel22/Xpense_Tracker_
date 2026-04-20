"""Currency routes."""
from decimal import Decimal
from fastapi import APIRouter, Query, HTTPException
from app.services.currency_service import CurrencyService

router = APIRouter()


@router.get("/currency/rates", tags=["currency"])
async def rates(base_currency: str = Query("USD")):
    try:
        return {"rates": CurrencyService.get_exchange_rates(base_currency)}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/currency/convert", tags=["currency"])
async def convert(from_currency: str = Query(...), to_currency: str = Query(...), amount: Decimal = Query(..., gt=0)):
    try:
        return CurrencyService.convert_currency(amount, from_currency, to_currency)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
