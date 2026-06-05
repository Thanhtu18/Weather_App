import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';

export type WeatherData = {
  name: string;
  main: {
    temp: number;
    humidity: number;
    pressure: number;
    feels_like: number;
  };
  weather: Array<{
    id: number;
    main: string;
    description: string;
    icon: string;
  }>;
  wind: {
    speed: number;
  };
};

type WeatherCardProps = {
  data: WeatherData;
  onPress: () => void;
};

export default function WeatherCard({ data, onPress }: WeatherCardProps) {
  const iconUrl = `https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png`;
  // Chuyển từ Kelvin sang Celsius nếu API mặc định trả về Kelvin. 
  // Thường thì ta sẽ gọi API thêm `&units=metric` để lấy thẳng độ C.
  // Giả sử dữ liệu đã là độ C.

  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <Text style={styles.cityName}>{data.name}</Text>
      
      <View style={styles.weatherContainer}>
        <Image source={{ uri: iconUrl }} style={styles.icon} />
        <View>
          <Text style={styles.temp}>{Math.round(data.main.temp)}°C</Text>
          <Text style={styles.description}>{data.weather[0].description}</Text>
        </View>
      </View>
      
      <Text style={styles.hint}>Nhấn để xem chi tiết</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 20,
    borderRadius: 20,
    alignItems: 'center',
    marginVertical: 20,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  cityName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
  },
  weatherContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    width: 100,
    height: 100,
  },
  temp: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#fff',
  },
  description: {
    fontSize: 18,
    color: '#eee',
    textTransform: 'capitalize',
  },
  hint: {
    marginTop: 15,
    fontSize: 14,
    color: '#ddd',
    fontStyle: 'italic',
  }
});
