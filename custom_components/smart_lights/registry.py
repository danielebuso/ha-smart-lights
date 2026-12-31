"""Keep user-assigned IDs across reloads. Forget only retired entities."""


def remove_owned(registry, entry_id, slug, *, fixture=False):
    targets = [("switch", slug + "_power")]
    if fixture:
        targets.append(("light", slug))
    for domain, unique_id in targets:
        entity_id = registry.async_get_entity_id(domain, "smart_lights", unique_id)
        if entity_id is None:
            continue
        entry = registry.async_get(entity_id)
        if entry and entry.config_entry_id == entry_id:
            registry.async_remove(entity_id)
