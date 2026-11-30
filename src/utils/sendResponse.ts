import type { Response } from "express";

interface ResponsePayload<T> {
  success: boolean;
  message: string;
  data: T;
}

const sendResponse = <T>(
  res: Response,
  statusCode: number,
  payload: ResponsePayload<T>,
) => {
  res.status(statusCode).json(payload);
};

export default sendResponse;
