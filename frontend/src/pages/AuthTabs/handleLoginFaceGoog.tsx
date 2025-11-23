const handleGoogleLogin = async () => {
   window.location.href = "http://localhost:5000/api/auth/google";
};
const handleFacebookLogin = () => {
   window.location.href = `http://localhost:5000/api/auth/facebook`;
};

export { handleFacebookLogin, handleGoogleLogin };
