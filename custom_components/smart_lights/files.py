"""One source of truth. Operations run in the HA executor under a shared lock."""

import hashlib
import os
import re
from pathlib import Path
from tempfile import NamedTemporaryFile

from .config import ConfigError, parse, require, validate_group


def revision(text):
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


class Files:
    def __init__(self, path):
        self.path = Path(path)

    def read(self):
        require(
            not self.path.is_symlink(),
            "folder_link",
        )
        self.path.mkdir(exist_ok=True)
        result = {}
        for path in sorted(self.path.glob("*.yaml")):
            require(
                not path.is_symlink() and path.is_file(),
                "not_file",
                name=path.name,
            )
            require(path.stat().st_size <= 32768, "file_size", name=path.name)
            text = path.read_bytes().decode("utf-8")
            result[path.stem] = {"text": text, "revision": revision(text)}
        return result

    @staticmethod
    def validate(docs, virtual):
        configs = {}
        errors = []
        for slug, doc in docs.items():
            try:
                require(
                    re.fullmatch(r"[a-z0-9][a-z0-9_]{0,62}", slug),
                    "filename",
                )
                configs[slug] = parse(doc["text"])
            except ConfigError as exc:
                exc.filename = f"{slug}.yaml"
                errors.append(exc)
        if len(errors) == 1:
            raise errors[0]
        if errors:
            raise ConfigError(
                "invalid_files", files=", ".join(e.filename for e in errors)
            )
        validate_group(configs, virtual)
        return configs

    @staticmethod
    def _check_revision(target, expected):
        require(
            not target.is_symlink()
            and target.is_file()
            and revision(target.read_bytes().decode("utf-8")) == expected,
            "updated",
        )

    def _delete(self, target, expected):
        self._check_revision(target, expected)
        # Recheck the file actually moved. Never overwrite an external editor's
        # replacement when rolling back a conflict.
        with NamedTemporaryFile(
            dir=self.path, prefix=".deleting-", delete=False
        ) as handle:
            staged = Path(handle.name)
        try:
            os.replace(target, staged)
        except OSError:
            staged.unlink(missing_ok=True)
            raise
        try:
            self._check_revision(staged, expected)
        except OSError, ValueError:
            try:
                os.link(staged, target, follow_symlinks=False)
            except OSError as err:
                raise ConfigError("recover_file", file=staged.name) from err
            staged.unlink()
            raise
        staged.unlink()

    def change(self, slug, expected, text, virtual):
        require(re.fullmatch(r"[a-z0-9][a-z0-9_]{0,62}", slug), "filename")
        target = self.path / (slug + ".yaml")
        docs = self.read()
        require(
            docs.get(slug, {}).get("revision", "") == expected,
            "conflict",
        )
        previous = docs.get(slug)
        if text is None:
            require(slug in docs, "missing_file")
            del docs[slug]
        else:
            docs[slug] = {"text": text, "revision": revision(text)}
        try:
            configs = self.validate(docs, virtual)
        except ConfigError as error:
            if text is None or not previous or error.filename == f"{slug}.yaml":
                raise
            # Repair one malformed file at a time. Never apply a partial set.
            if not error.filename and error.key != "invalid_files":
                raise
            self.validate({slug: docs[slug]}, virtual)
            try:
                parse(previous["text"])
            except ConfigError:
                configs = None
            else:
                raise error
        if text is None:
            self._delete(target, expected)
        else:
            temp = None
            try:
                with NamedTemporaryFile(dir=self.path, delete=False) as handle:
                    temp = Path(handle.name)
                    handle.write(text.encode("utf-8"))
                    handle.flush()
                    os.fsync(handle.fileno())
                if expected:
                    self._check_revision(target, expected)
                    os.replace(temp, target)
                else:
                    # Do not replace a file another editor created while we validated.
                    os.link(temp, target)
            finally:
                if temp is not None:
                    temp.unlink(missing_ok=True)
        return docs, configs
