import 'es6-promise/auto';
import 'es6-symbol/implement';
import React from 'react';
import { createRoot } from 'react-dom/client';
import moment from 'moment';
import 'moment/locale/ru';
import './index.css';
import App from './app'

moment.locale('ru');
createRoot(document.getElementById('root')).render(<App />);
