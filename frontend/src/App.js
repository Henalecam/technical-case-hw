import React, { useState } from 'react';
import './App.css';
import CasoTeste1 from './components/CasoTeste1';
import CasoTeste2 from './components/CasoTeste2';

function App() {
  const [abaAtiva, setAbaAtiva] = useState('caso1');

  return (
    <div className="App">
      <header className="App-header">
        <h1>Teste Backend T3 - H&W Publishing</h1>
        <p>Sistema de testes técnicos</p>
      </header>

      <div className="tabs">
        <button
          className={`tab ${abaAtiva === 'caso1' ? 'active' : ''}`}
          onClick={() => setAbaAtiva('caso1')}
        >
          Caso 1 - NodeJS + Filas + NoSQL
        </button>
        <button
          className={`tab ${abaAtiva === 'caso2' ? 'active' : ''}`}
          onClick={() => setAbaAtiva('caso2')}
        >
          Caso 2 - Python + Selenium
        </button>
      </div>

      <div className="content">
        {abaAtiva === 'caso1' && <CasoTeste1 />}
        {abaAtiva === 'caso2' && <CasoTeste2 />}
      </div>
    </div>
  );
}

export default App;


