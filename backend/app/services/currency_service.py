"""Currency service for exchange rates and conversions."""
from typing import Dict
from decimal import Decimal
from datetime import datetime, timedelta
import requests as http_requests


class CurrencyService:
    """Service class for currency operations."""
    CACHE = {}
    CACHE_DURATION = 86400
    API_URL = "https://api.exchangerate-api.com/v4/latest"

    @staticmethod
    def get_exchange_rates(base_currency: str = "USD") -> Dict[str, float]:
        cache_key = f"rates_{base_currency}"
        if cache_key in CurrencyService.CACHE:
            ts, data = CurrencyService.CACHE[cache_key]
            if datetime.utcnow() - ts < timedelta(seconds=CurrencyService.CACHE_DURATION):
                return data
        try:
            resp = http_requests.get(f"{CurrencyService.API_URL}/{base_currency}", timeout=5)
            resp.raise_for_status()
            rates = resp.json().get("rates", {})
            CurrencyService.CACHE[cache_key] = (datetime.utcnow(), rates)
            return rates
        except Exception:
            if cache_key in CurrencyService.CACHE:
                return CurrencyService.CACHE[cache_key][1]
            return {"USD": 1.0, "EUR": 0.92, "GBP": 0.79, "INR": 83.45}

    @staticmethod
    def convert_currency(amount: Decimal, from_currency: str, to_currency: str) -> dict:
        if from_currency == to_currency:
            return {"original": {"currency": from_currency, "amount": float(amount)}, "converted": {"currency": to_currency, "amount": float(amount)}}
        rates = CurrencyService.get_exchange_rates(from_currency)
        if to_currency not in rates:
            raise ValueError(f"Unsupported currency: {to_currency}")
        converted = amount * Decimal(str(rates[to_currency]))
        return {"original": {"currency": from_currency, "amount": float(amount)}, "converted": {"currency": to_currency, "amount": float(converted)}}
