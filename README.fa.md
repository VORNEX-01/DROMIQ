# DROMIQ

**حرکت جهانی؛ دید کامل بر عملیات.**

[English](README.md) · [فارسی](README.fa.md)

DROMIQ یک پلتفرم مدیریت عملیات لجستیک است که رهگیری مرسوله‌ها، مدیریت ناوگان، عملیات مسیرها و تحلیل عملکرد را در یک فضای کاری یکپارچه جمع می‌کند.

## بخش‌های محصول

- ایجاد، ویرایش، جست‌وجو و فیلتر مرسوله‌ها همراه با تاریخچه رهگیری
- مدیریت مشتریان، رانندگان و خودروها
- مدیریت مسیرها و ارتباط آن‌ها با مرسوله‌ها
- تحلیل عملیات و خلاصه وضعیت مرسوله‌ها
- مرکز اعلان‌ها
- رهگیری عمومی مرسوله و ثبت درخواست همکاری
- پنل عملیاتی با دسترسی مبتنی بر احراز هویت

## فناوری‌ها

**فرانت‌اند:** React، TypeScript، Vite، React Router، Leaflet، Recharts و Framer Motion

**بک‌اند:** Python، Django، Django REST Framework و Simple JWT

**داده:** PostgreSQL سازگار با Neon یا SQLite برای توسعه محلی

## ساختار مخزن

- frontend — اپلیکیشن React
- backend — API و اپلیکیشن‌های دامنه Django
- docs — مشخصات محصول، راهنمای پروژه، شِمای API و راهنمای انتشار
- .github/workflows — بررسی خودکار فرانت‌اند و بک‌اند

## اجرای محلی

### بک‌اند

```bash
cd backend
python -m venv .venv
pip install -r requirements.txt
copy .env.example .env
python manage.py migrate
python manage.py runserver
```

### فرانت‌اند

```bash
cd frontend
npm ci
copy .env.example .env
npm run dev
```

سرور توسعه فرانت‌اند روی پورت ۵۱۷۳ و API جنگو به‌صورت پیش‌فرض روی پورت ۸۰۰۰ اجرا می‌شود.

## API

- سلامت سرویس: /api/health/
- مستندات OpenAPI: /api/docs/

## انتشار

مراحل ساخت مخزن GitHub، راه‌اندازی بک‌اند، اتصال PostgreSQL در Neon و انتشار فرانت‌اند روی Cloudflare Pages در راهنمای انتشار پروژه آمده است.

## وضعیت پروژه

DROMIQ یک پروژه نمونه‌کار در حال توسعه است. رابط کاربری و API در حال تکمیل‌اند و زیرساخت انتشار نهایی و سرویس‌های زنده هنوز پیکربندی نشده‌اند.

---

ساخته‌شده توسط **VORNEX**.
