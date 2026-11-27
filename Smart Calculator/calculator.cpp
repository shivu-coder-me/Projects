
#include <cmath>
#include <cstdlib>
#include <cctype>

// Simple expression parser for +, -, * and /
class Parser {
private:
    const char* text;

    void skipSpaces() {
        while (*text && std::isspace(
            static_cast<unsigned char>(*text))) {
            text++;
        }
    }

    double factor() {
        skipSpaces();

        if (*text == '+') {
            text++;
            return factor();
        }

        if (*text == '-') {
            text++;
            return -factor();
        }

        char* end;
        double value = std::strtod(text, &end);

        if (end == text) {
            throw 1;
        }

        text = end;
        return value;
    }

    double term() {
        double value = factor();

        while (true) {
            skipSpaces();

            if (*text == '*') {
                text++;
                value *= factor();
            } else if (*text == '/') {
                text++;

                double divisor = factor();

                if (divisor == 0) {
                    throw 1;
                }

                value /= divisor;
            } else {
                break;
            }
        }

        return value;
    }

public:
    explicit Parser(const char* input) : text(input) {}

    double expression() {
        double value = term();

        while (true) {
            skipSpaces();

            if (*text == '+') {
                text++;
                value += term();
            } else if (*text == '-') {
                text++;
                value -= term();
            } else {
                break;
            }
        }

        skipSpaces();

        if (*text != '\0') {
            throw 1;
        }

        return value;
    }
};

// Function accessible from JavaScript
extern "C" {
    double calculate(const char* input) {
        try {
            Parser parser(input);
            double result = parser.expression();

            if (!std::isfinite(result)) {
                return NAN;
            }

            return result;
        } catch (...) {
            return NAN;
        }
    }
}
