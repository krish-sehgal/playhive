import { Route, Routes } from "react-router-dom"

import ProtectRoute from "./components/ProtectRoute"
import Login from "./pages/Login"
import HomePage from "./pages/Home"
import { useAuth } from "./hooks/useAuth";
import CreateGame from "./pages/CreateGame";


function App() {
  useAuth()
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectRoute />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/create" element={<CreateGame />} />
      </Route>
    </Routes>
  )
}

export default App
