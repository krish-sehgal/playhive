import { Route, Routes } from "react-router-dom"

import ProtectRoute from "./components/ProtectRoute"
import Login from "./pages/Login"
import HomePage from "./pages/Home"
import { useAuth } from "./hooks/useAuth";
import CreateGame from "./pages/CreateGame";
import Profile from "./pages/Profile";
import Layout from "./Layout";
import Game from "./pages/Game";


function App() {
  useAuth()
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectRoute />}>
        <Route path="/game/:id" element={<Game />} />
        <Route element={<Layout />} >
          <Route path="/" element={<HomePage />} />
          <Route path="/create" element={<CreateGame />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
      </Route>
    </Routes>
  )
}

export default App
