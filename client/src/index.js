import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Redux Imports
import { store } from './app/store'; // Import the store you just created
import { Provider } from 'react-redux'; // Import the Provider from react-redux

const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
    <React.StrictMode>
        {/* Wrap the entire application with the Redux Provider */}
        <Provider store={store}>
            <App />
        </Provider>
    </React.StrictMode>
);