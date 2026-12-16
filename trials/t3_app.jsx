import React, { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { init, useFocusable, FocusContext, setFocus, getCurrentFocusKey } from '@noriginmedia/norigin-spatial-navigation';
init({ debug: false, visualDebug: false });
window.__log = [];
function Item({ k, label, w = 70, h = 60 }) {
  const { ref, focused } = useFocusable({ focusKey: k, onEnterPress: () => window.__log.push('enter:' + k) });
  return <div ref={ref} data-k={k} className={focused ? 'f' : ''} style={{ width: w, height: h, border: '2px solid ' + (focused ? '#f60' : '#333'), display: 'inline-flex', alignItems: 'center', justifyContent: 'center', margin: 4, font: '12px monospace', boxSizing: 'border-box' }}>{label}</div>;
}
function Group({ k, children, style, save = true }) {
  const { ref, focusKey } = useFocusable({ focusKey: k, saveLastFocusedChild: save, trackChildren: true, isFocusBoundary: false });
  return <FocusContext.Provider value={focusKey}><div ref={ref} style={style}>{children}</div></FocusContext.Provider>;
}
function App() {
  useEffect(() => { setFocus('it-0'); }, []);
  const items = []; for (let i = 0; i < 20; i++) items.push(<Item key={i} k={'it-' + i} label={'格' + i} />);
  return <div style={{ display: 'flex', gap: 16, padding: 16 }}>
    <Group k="tabs" style={{ display: 'flex', flexDirection: 'column', width: 90 }}><Item k="tab-wpn" label="武器" w={80} h={40} /><Item k="tab-arm" label="防具" w={80} h={40} /><Item k="tab-use" label="消耗品" w={80} h={40} /></Group>
    <div><Group k="grid" style={{ width: 5 * 78 }}>{items}</Group>
      <Group k="actions" style={{ marginTop: 12 }}><Item k="btn-use" label="使用" w={230} h={40} /><Item k="btn-drop" label="丢弃" w={150} h={40} /></Group></div>
  </div>;
}
createRoot(document.getElementById('root')).render(<App />);
window.__cur = () => getCurrentFocusKey();
