import { Route, Routes } from "react-router-dom"

import ProtectRoute from "./components/ProtectRoute"
import Login from "./pages/Login"
import Home from "./pages/Home"
import useAuth from "./hooks/useAuth";


function App() {
  const isAuthenticated: boolean = !!useAuth(); // Replace with your authentication logic
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectRoute isAuthenticated={isAuthenticated} />}>
        <Route path="/" element={<Home />} />
      </Route>
    </Routes>
  )
}

export default App
