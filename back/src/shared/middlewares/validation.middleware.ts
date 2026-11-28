import { Request, Response, NextFunction } from "express";
import { ZodType } from "zod";

export const validate = (schema: ZodType) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const errors = result.error.flatten().fieldErrors;
      const first = Object.values(errors).flat()[0];
      res.status(400).json({
        message: first ?? "Les données envoyées sont invalides.",
        errors,
      });
      return;
    }

    req.body = result.data;
    next();
  };
};
