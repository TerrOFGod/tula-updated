fetch('http://localhost:3000/api/verify', { 
  method: 'POST', 
  headers: { 'Content-Type': 'application/json' }, 
  body: JSON.stringify({ nodes: [], edges: [], formulas: ['P>=1.0 [ F "coins" > 0 ]'] }) 
}).then(r => r.json()).then(console.log).catch(console.error);
