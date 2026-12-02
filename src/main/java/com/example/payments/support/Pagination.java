package com.example.payments.support;

import com.example.payments.error.ApiException;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;

public final class Pagination {

    private Pagination() {
    }

    public static void validate(int page, int size) {
        if (page < 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_PAGINATION",
                    "Le numero de page doit etre superieur ou egal a 0.");
        }
        if (size < 1 || size > 100) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_PAGINATION",
                    "La taille de page doit etre comprise entre 1 et 100.");
        }
    }

    public static Pageable newestFirst(int page, int size) {
        validate(page, size);
        return PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
    }
}
