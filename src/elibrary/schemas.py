from datetime import date, datetime
from typing import Annotated, ClassVar, Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, StringConstraints, model_validator

Id = Annotated[int, Field(gt=0, le=2**63 - 1)]
Name = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)]
Title = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=255)]
Password = Annotated[str, StringConstraints(min_length=8, max_length=128)]
Email = Annotated[EmailStr, Field(max_length=254)]
Rating = Annotated[int, Field(ge=1, le=5)]
ReadingStatus = Literal["planned", "reading", "finished"]


class Input(BaseModel):
    model_config = ConfigDict(extra="forbid")


class Patch(Input):
    non_nullable_fields: ClassVar[tuple[str, ...]] = ()

    @model_validator(mode="after")
    def validate_changes(self):
        if not self.model_fields_set:
            raise ValueError("Provide at least one field")
        if any(
            name in self.model_fields_set and getattr(self, name) is None
            for name in self.non_nullable_fields
        ):
            raise ValueError("This field cannot be null")
        return self


class BookCreate(Input):
    title: Title
    published_on: date | None = None
    description: str | None = None
    author_ids: list[Id] = Field(default_factory=list)
    genre_ids: list[Id] = Field(default_factory=list)


class BookPatch(Patch):
    non_nullable_fields = ("title", "author_ids", "genre_ids")
    title: Title | None = None
    published_on: date | None = None
    description: str | None = None
    author_ids: list[Id] | None = None
    genre_ids: list[Id] | None = None


class AuthorCreate(Input):
    first_name: Name
    last_name: Name


class AuthorPatch(Patch):
    non_nullable_fields = ("first_name", "last_name")
    first_name: Name | None = None
    last_name: Name | None = None


class GenreCreate(Input):
    name: Name
    description: str | None = None


class GenrePatch(Patch):
    non_nullable_fields = ("name",)
    name: Name | None = None
    description: str | None = None


class Login(Input):
    email: Email
    password: Password


class Register(Login):
    name: Name


class PasswordChange(Input):
    current_password: Password
    new_password: Password


class CollectionCreate(Input):
    book_id: Id
    status: ReadingStatus = "planned"
    rating: Rating | None = None


class CollectionPatch(Patch):
    non_nullable_fields = ("status",)
    status: ReadingStatus | None = None
    rating: Rating | None = None


class BookResult(BaseModel):
    id: int
    title: str
    published_on: date | None
    description: str | None
    author_ids: list[int]
    genre_ids: list[int]


class BookPage(BaseModel):
    items: list[BookResult]
    limit: int
    offset: int
    total: int


class AuthorResult(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    first_name: str
    last_name: str


class GenreResult(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    description: str | None


class UserResult(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    email: str
    role: str


class Token(BaseModel):
    access_token: str
    token_type: Literal["bearer"] = "bearer"
    expires_in: int


class CollectionResult(BaseModel):
    book: BookResult
    added_at: datetime
    status: ReadingStatus
    rating: int | None
