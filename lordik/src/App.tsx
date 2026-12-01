import { AnimatePresence, motion } from 'framer-motion';
import { useRoute } from './lib/router';
import { Home } from './screens/Home';
import { Play } from './screens/Play';
import { Saved } from './screens/Saved';
import { Unlock } from './screens/Unlock';

export default function App() {
  const route = useRoute();
  const key = route.name === 'play' ? `play:${route.mode}` : route.name;
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.div key={key} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
        {route.name === 'home' && <Home />}
        {route.name === 'play' && <Play mode={route.mode} />}
        {route.name === 'saved' && <Saved />}
        {route.name === 'unlock' && <Unlock />}
      </motion.div>
    </AnimatePresence>
  );
}
