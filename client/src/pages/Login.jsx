import React from 'react';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col min-h-screen bg-gray-100">
      <div className="flex-1 w-full bg-cover bg-center shadow-lg" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1555507036-ab1e4006a8a0?q=80&w=600&auto=format&fit=crop')" }}>
      </div>
      <div className="flex-1 flex flex-col justify-center px-6 py-10 bg-white -mt-6 rounded-t-[40px] z-10 w-full max-w-md mx-auto relative">
        <h1 className="text-3xl font-bold mb-8 text-center text-gray-800">Save Food,<br />Save Money</h1>
        
        <div className="flex flex-col gap-4 w-full">
          <button 
            onClick={() => console.log("Apple button clicked")}
            className="w-full bg-black text-white py-4 rounded-xl font-semibold hover:bg-gray-800 transition-colors shadow-md text-lg"
          >
            Continue with Apple
          </button>
          
          <button 
            onClick={() => console.log("Facebook button clicked")}
            className="w-full bg-blue-600 text-white py-4 rounded-xl font-semibold hover:bg-blue-700 transition-colors shadow-md text-lg"
          >
            Continue with Facebook
          </button>
          
          <button 
            onClick={() => {
              console.log("clicked");
              navigate("/verify");
            }}
            className="bg-green-600 text-white px-6 py-2 rounded-lg w-full"
          >
            Continue with Email
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
