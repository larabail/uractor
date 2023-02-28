'use strict';

const electron = require('electron');
const url = require('url');
const path = require('path');
const { app, BrowserWindow, Menu, ipcMain, ipcRenderer, dialog, remote } = electron;
const fs = require('fs');

let moviesWindow;

app.on('ready', () => {
    moviesWindow = new BrowserWindow({
        width: 1800,
        height: 800,
        icon: __dirname + "round_logo.png",
        //autoHideMenuBar: true,
        webPreferences: {
            nodeIntegration: true,
            enableRemoteModule: true,
            webSecurity: false
        }
    });

    //load html into window
    moviesWindow.loadURL(url.format({
        pathname: path.join(__dirname, 'index.html'),
        protocol: 'file:',
        slashes: true
    }));
    moviesWindow.maximize();

    //Quit app when closed
    moviesWindow.on('closed', function () {
        app.quit();
    });
});
