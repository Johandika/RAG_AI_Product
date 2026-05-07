import { BadRequestException, Injectable, PipeTransform } from "@nestjs/common";
import type { ZodSchema } from "zod";

@Injectable()
export class ZodValidationPipe implements PipeTransform {
  constructor(private readonly schema: ZodSchema) {}

  transform(value: unknown) {
    let normalizedValue = value;

    if (typeof normalizedValue === "string") {
      try {
        normalizedValue = JSON.parse(normalizedValue);
      } catch {
        throw new BadRequestException({
          message: "Validation error",
          issues: [
            {
              code: "invalid_json",
              path: [],
              message: "Request body must be valid JSON",
            },
          ],
        });
      }
    }

    const parsed = this.schema.safeParse(normalizedValue);
    if (!parsed.success) {
      throw new BadRequestException({
        message: "Validation error",
        issues: parsed.error.issues,
      });
    }

    return parsed.data;
  }
}
