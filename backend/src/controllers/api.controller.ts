import { Request, Response } from "express";
const ApiController = (req: Request, res: Response) => {
   res.send("<h1>Day la trang API</h1>");
};
export default ApiController;
