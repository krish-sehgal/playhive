import { useAuthStore } from '../store/auth.store';

function Home() {
  const { user } = useAuthStore();
  return (
    <div>
      welcome to the Home page!
      {user && <p>Welcome, {user}</p>}
    </div>
  )
}

export default Home
