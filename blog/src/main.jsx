import React from 'react';
import { hydrateRoot } from 'react-dom/client';
import { App } from './App.jsx';
import './style.css';
import '../../shared/header.css';

hydrateRoot(document.getElementById('root'), <App pathname={window.location.pathname} />);
