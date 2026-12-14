class ApplicationError(Exception):
    def __init__(self, detail: str, code: str) -> None:
        super().__init__(detail)
        self.detail = detail
        self.code = code


class NotFoundError(ApplicationError):
    def __init__(self, detail: str) -> None:
        super().__init__(detail, "NOT_FOUND")


class ConflictError(ApplicationError):
    def __init__(self, detail: str) -> None:
        super().__init__(detail, "CONFLICT")


class ValidationError(ApplicationError):
    def __init__(self, detail: str) -> None:
        super().__init__(detail, "VALIDATION_ERROR")
