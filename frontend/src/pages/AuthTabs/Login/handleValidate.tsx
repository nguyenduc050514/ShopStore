const handleValidateField = (name: string, value: string): string => {
   let error: string = "";
   if (name === "userLogin") {
      if (!value) error = "Vui lòng nhập tên đăng nhập hoặc email";
      else if (value.length < 6)
         error = "Tên đăng nhập phải có ít nhất 6 ký tự";
   }

   if (name === "password") {
      if (!value) error = "Vui lòng nhập mật khẩu";
      else if (value.length < 6) error = "Mật khẩu phải có ít nhất 6 ký tự";
   }

   return error;
};

export { handleValidateField };
