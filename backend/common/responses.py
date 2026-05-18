from rest_framework.response import Response


def success_response(data=None, message: str = "OK", status_code: int = 200) -> Response:
    return Response({"message": message, "data": data}, status=status_code)


def error_response(message: str, errors=None, status_code: int = 400) -> Response:
    return Response({"message": message, "errors": errors or {}}, status=status_code)
