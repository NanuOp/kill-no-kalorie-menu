from __future__ import annotations

from api.models import QuestSettings


def get_quest_settings() -> QuestSettings:
    """Get or create QuestSettings singleton."""
    return QuestSettings.objects.first() or QuestSettings()


def serialize_quest_settings(qs: QuestSettings) -> dict:
    """Serialize QuestSettings to a plain dictionary."""
    return {
        "id": qs.id,
        "season_mode": qs.season_mode,
        "orders_use_calendar": qs.orders_use_calendar,
        "section_enabled": qs.section_enabled,
        "custom_headline": qs.custom_headline,
        "custom_subtext": qs.custom_subtext,
        "default_city_slug": qs.default_city_slug,
        "show_off_season_cards": qs.show_off_season_cards,
        "footer_tagline": qs.footer_tagline,
        "quest_01_label": qs.quest_01_label,
        "quest_02_label": qs.quest_02_label,
        "quest_03_heading": qs.quest_03_heading,
        "quest_03_label": qs.quest_03_label,
        "updated_at": qs.updated_at.isoformat() if qs.updated_at else None,
    }