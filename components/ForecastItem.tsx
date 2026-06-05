import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';

type ForecastItemProps = {
  time: string; // "15:00"
  icon: string;
  temp: number;
  pop: number; // probability of precipitation (0 - 1)
};

export default function ForecastItem({ time, icon, temp, pop }: ForecastItemProps) {
  const iconUrl = `https://openweathermap.org/img/wn/${icon}@2x.png`;
  
  return (
    <View style={styles.container}>
      <Text style={styles.time}>{time}</Text>
      <Image source={{ uri: iconUrl }} style={styles.icon} />
      <Text style={styles.temp}>{Math.round(temp)}°</Text>
      {pop > 0 && (
        <Text style={styles.pop}>{Math.round(pop * 100)}%</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginRight: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 15,
    borderRadius: 20,
    minWidth: 80,
  },
  time: {
    color: '#ddd',
    fontSize: 16,
    marginBottom: 5,
  },
  icon: {
    width: 50,
    height: 50,
  },
  temp: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 5,
  },
  pop: {
    color: '#64d2ff',
    fontSize: 12,
    marginTop: 5,
    fontWeight: '600',
  }
});
