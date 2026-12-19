import React from 'react';

const css = `
@keyframes rb-fade-in { from { opacity: 0; } to { opacity: 1; } }
@keyframes rb-fade-in-up {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes rb-pop-in {
  from { opacity: 0; transform: scale(0.96) translateY(6px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}
@keyframes rb-spin { to { transform: rotate(360deg); } }
@keyframes rb-gradient-pan {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}
.rb-hover-card {
  transition: border-color 0.18s ease, transform 0.15s ease, background-color 0.18s ease, box-shadow 0.18s ease;
}
.rb-hover-card:hover { border-color: #4c86f5; transform: translateY(-2px); box-shadow: 0 10px 24px rgba(5, 8, 20, 0.35); }
.rb-hover-row { transition: background-color 0.16s ease; }
.rb-hover-row:hover { background-color: #16213a; }
.rb-press { transition: transform 0.12s ease, filter 0.15s ease; }
.rb-press:hover { filter: brightness(1.1); transform: translateY(-1px); }
.rb-press:active { transform: scale(0.97); }
.rb-link-hover { transition: color 0.15s ease; }
.rb-link-hover:hover { color: #f1f4fa; }
.rb-spinner { animation: rb-spin 0.8s linear infinite; }
.rb-fade-in { animation: rb-fade-in-up 0.3s ease both; }
.rb-gradient-text {
  background: linear-gradient(135deg, #8db1ff 0%, #c6b3ff 60%, #8db1ff 100%);
  background-size: 200% auto;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: rb-gradient-pan 6s ease infinite;
}
body { margin: 0; }
`;

export const GlobalStyles: React.FC = () => <style>{css}</style>;
