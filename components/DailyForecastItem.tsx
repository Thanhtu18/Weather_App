import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';

type DailyForecastItemProps = {
  dayName: string; // e.g. "Thứ 2" or "Hôm nay"
  icon: string;
  minTemp: number;
  maxTemp: number;
  pop: number;
  description: string;
};

export default function DailyForecastItem({ dayName, icon, minTemp, maxTemp, pop, description }: DailyForecastItemProps) {
  const iconUrl = `https://openweathermap.org/img/wn/${icon}.png`;

  return (
    <View style={styles.container}>
      <Text style={styles.dayText}>{dayName}</Text>
      
      <View style={styles.centerSection}>
        {pop > 0 ? (
          <Text style={styles.popText}>{Math.round(pop * 100)}%</Text>
        ) : (
          <View style={styles.popPlaceholder} />
        )}
        <Image source={{ uri: iconUrl }} style={styles.icon} />
      </View>

      <View style={styles.tempSection}>
        <Text style={styles.minTemp}>{Math.round(minTemp)}°</Text>
        <View style={styles.tempBar} />
        <Text style={styles.maxTemp}>{Math.round(maxTemp)}°</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  dayText: {
    flex: 2,
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  centerSection: {
    flex: 3,
    flexDirection: 'row',
    alignItems: 'center',
  },
  popText: {
    color: '#64d2ff',
    fontSize: 14,
    fontWeight: 'bold',
    width: 40,
  },
  popPlaceholder: {
    width: 40,
  },
  icon: {
    width: 40,
    height: 40,
    marginLeft: 10,
  },
  tempSection: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  minTemp: {
    color: '#aaa',
    fontSize: 18,
    fontWeight: '600',
    width: 35,
    textAlign: 'right',
  },
  tempBar: {
    height: 4,
    width: 40,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 2,
    marginHorizontal: 8,
  },
  maxTemp: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    width: 35,
    textAlign: 'right',
  }
});
