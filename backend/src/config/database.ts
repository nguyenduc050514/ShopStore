import mongoose from "mongoose";
const MONGOOSE_URL = process.env.MONGOOSE_URL as string;
const connect = async (): Promise<void> => {
   try {
      await mongoose.connect(MONGOOSE_URL);
      console.log("Connect success ✅");
   } catch (error) {
      console.log("Connect error ❌");
   }
};
export default connect;
