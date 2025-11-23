import type { IFormData, ITouchedForm } from "./Types";

const handle = (
   formData: IFormData,
   touched: ITouchedForm,
   setFormData: React.Dispatch<React.SetStateAction<IFormData>>,
   setErrors: React.Dispatch<React.SetStateAction<IFormData>>,
   setTouched: React.Dispatch<React.SetStateAction<ITouchedForm>>
) => {
   const validateEmail = (email: string): boolean => {
      const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return regexEmail.test(email);
   };

   const validateField = (name: string, value: string): string => {
      let error: string = "";
      value = value.trim();
      if (name === "username") {
         if (!value) error = "Vui lòng nhập tên đăng nhập";
         else if (value.length < 6)
            error = "Tên đăng nhập phải có ít nhất 6 ký tự";
         else if (!/^[a-zA-Z0-9_]+$/.test(value))
            error = "Tên đăng nhập chỉ chứa chữ, số và dấu gạch dưới";
      }

      if (name === "email") {
         if (!value) error = "Vui lòng nhập email";
         else if (!validateEmail(value)) error = "Email không hợp lệ";
      }

      if (name === "password") {
         if (!value) error = "Vui lòng nhập mật khẩu";
         else if (value.length < 6) error = "Mật khẩu phải có ít nhất 6 ký tự";
      }

      if (name === "confirmPassword") {
         if (!value) error = "Vui lòng xác nhận mật khẩu";
         else if (value !== formData.password)
            error = "Mật khẩu xác nhận không khớp";
      }

      return error;
   };

   const handleChange = ({
      target: { name, value },
   }: React.ChangeEvent<HTMLInputElement>): void => {
      setFormData((prev) => ({
         ...prev,
         [name]: value,
      }));

      if (touched[name as keyof ITouchedForm]) {
         setErrors((prev) => ({
            ...prev,
            [name]: validateField(name, value),
         }));
      }

      if (name === "password" && touched.confirmPassword) {
         setErrors((prev) => ({
            ...prev,
            confirmPassword:
               formData.confirmPassword && formData.confirmPassword !== value
                  ? "Mật khẩu xác nhận không khớp"
                  : "",
         }));
      }
   };

   const handleBlur = ({
      target: { name, value },
   }: React.FocusEvent<HTMLInputElement>): void => {
      setTouched((prev) => ({
         ...prev,
         [name]: true,
      }));
      setErrors((prev) => ({
         ...prev,
         [name]: validateField(name, value),
      }));
   };
   const validateAllFields = (): IFormData => {
      console.log(123);
      const newErrors: IFormData = {
         username: "",
         email: "",
         password: "",
         confirmPassword: "",
      };

      for (const key in formData) {
         const fieldName = key as keyof IFormData;
         const value = formData[fieldName];
         newErrors[fieldName] = validateField(fieldName, value);
      }
      setErrors(newErrors);
      setTouched({
         username: true,
         email: true,
         password: true,
         confirmPassword: true,
      });

      return newErrors;
   };

   return { handleBlur, handleChange, validateAllFields };
};

export default handle;
