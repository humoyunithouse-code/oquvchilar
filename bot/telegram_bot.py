import asyncio
import os

os.environ.setdefault(
    "DJANGO_SETTINGS_MODULE",
    "grocery_store.settings"
)

import django
django.setup()

from aiogram import Bot, Dispatcher, F
from aiogram.filters import CommandStart
from aiogram.types import (
    Message,
    ReplyKeyboardMarkup,
    KeyboardButton,
    ReplyKeyboardRemove
)
from aiogram.fsm.context import FSMContext
from aiogram.fsm.state import State, StatesGroup
from aiogram.fsm.storage.memory import MemoryStorage
from asgiref.sync import sync_to_async

from shop.models import Customer


TOKEN = os.getenv("BOT_TOKEN")

bot = Bot(token=TOKEN) if TOKEN else None
dp = Dispatcher(storage=MemoryStorage())


class Register(StatesGroup):
    full_name = State()
    phone = State()


start_keyboard = ReplyKeyboardMarkup(
    keyboard=[
        [KeyboardButton(text="📝 Ro‘yxatdan o‘tish")]
    ],
    resize_keyboard=True
)

phone_keyboard = ReplyKeyboardMarkup(
    keyboard=[
        [
            KeyboardButton(
                text="📱 Telefon raqamni yuborish",
                request_contact=True
            )
        ]
    ],
    resize_keyboard=True,
    one_time_keyboard=True
)


@dp.message(CommandStart())
async def start(message: Message):
    await message.answer(
        "Assalomu alaykum! 👋\n\n"
        "Savdo platformamizga xush kelibsiz.\n"
        "Ro‘yxatdan o‘tish uchun tugmani bosing.",
        reply_markup=start_keyboard
    )


@dp.message(F.text == "📝 Ro‘yxatdan o‘tish")
async def register_start(
    message: Message,
    state: FSMContext
):
    await state.set_state(Register.full_name)

    await message.answer(
        "Ism va familiyangizni kiriting:",
        reply_markup=ReplyKeyboardRemove()
    )


@dp.message(Register.full_name)
async def get_name(
    message: Message,
    state: FSMContext
):
    full_name = (message.text or "").strip()

    if len(full_name) < 3:
        await message.answer(
            "Iltimos, ism va familiyangizni to‘liq kiriting."
        )
        return

    await state.update_data(full_name=full_name)
    await state.set_state(Register.phone)

    await message.answer(
        "Telefon raqamingizni yuboring:",
        reply_markup=phone_keyboard
    )


@dp.message(Register.phone, F.contact)
async def get_phone(
    message: Message,
    state: FSMContext
):
    contact = message.contact

    if contact.user_id != message.from_user.id:
        await message.answer(
            "Iltimos, o‘zingizning telefon raqamingizni yuboring."
        )
        return

    phone = contact.phone_number
    data = await state.get_data()

    @sync_to_async
    def save_customer():
        customer, created = Customer.objects.update_or_create(
            telegram_id=message.from_user.id,
            defaults={
                "full_name": data["full_name"],
                "phone": phone,
                "telegram_username": (
                    message.from_user.username or ""
                ),
            }
        )
        return created

    try:
        created = await save_customer()
        
    except Exception:
        await message.answer(
            "Bu telefon raqam boshqa mijozga tegishli "
            "yoki saqlashda xatolik yuz berdi."
        )
        return

    await state.clear()

    await message.answer(
        (
            "🎉 Siz muvaffaqiyatli ro‘yxatdan o‘tdingiz!"
            if created
            else "✅ Ma'lumotlaringiz yangilandi!"
        )
        + "\n\n"
        "Savdo platformamizga xush kelibsiz!",
        reply_markup=ReplyKeyboardRemove()
    )


@dp.message(Register.phone)
async def invalid_phone(message: Message):
    await message.answer(
        "Telefon raqamingizni tugma orqali yuboring.",
        reply_markup=phone_keyboard
    )


async def main():
    if not TOKEN:
        raise ValueError("BOT_TOKEN .env faylida topilmadi!")

    print("Telegram bot ishga tushdi!")

    await dp.start_polling(bot)


if __name__ == "__main__":
    asyncio.run(main())
