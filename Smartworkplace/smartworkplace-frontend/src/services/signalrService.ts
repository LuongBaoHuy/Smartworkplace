import * as signalR from '@microsoft/signalr';
import { Alert } from '@/types';

const HUB_URL = import.meta.env.VITE_SIGNALR_URL || 'http://localhost:5000/hubs/sensor';

class SignalRService {
  private connection: signalR.HubConnection | null = null;

  public startConnection = async (): Promise<void> => {
    this.connection = new signalR.HubConnectionBuilder()
      .withUrl(HUB_URL)
      .withAutomaticReconnect()
      .build();

    try {
      await this.connection.start();
      console.log('SignalR Connected');
    } catch (err) {
      console.error('SignalR Connection Error: ', err);
      setTimeout(() => this.startConnection(), 5000);
    }
  };

  public onSensorAlert = (callback: (alert: Alert) => void): void => {
    if (this.connection) {
      this.connection.on('ReceiveSensorAlert', callback);
    }
  };

  public onSensorUpdate = (callback: (data: any) => void): void => {
    if (this.connection) {
      this.connection.on('ReceiveSensorUpdate', callback);
    }
  };

  public stopConnection = async (): Promise<void> => {
    if (this.connection) {
      await this.connection.stop();
    }
  };
}

export default new SignalRService();