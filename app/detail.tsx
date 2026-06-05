import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, ImageBackground, ScrollView, ActivityIndicator, Alert, Image } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import ForecastItem from '@/components/ForecastItem';
import DailyForecastItem from '@/components/DailyForecastItem';

const apiKey = process.env.EXPO_PUBLIC_WEATHER_API_KEY;
const baseUrl = process.env.EXPO_PUBLIC_WEATHER_API_URL;

export default function DetailScreen() {
  const { lat, lon, name } = useLocalSearchParams<{ lat: string; lon: string; name: string }>();
  
  const [currentWeather, setCurrentWeather] = useState<any>(null);
  const [airPollution, setAirPollution] = useState<any>(null);
  const [forecast, setForecast] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (lat && lon) {
      fetchAllData();
    }
  }, [lat, lon]);

  const fetchAllData = async () => {
    try {
      const [currentRes, airRes, forecastRes] = await Promise.all([
        fetch(`${baseUrl}/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=vi`),
        fetch(`https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${apiKey}`),
        fetch(`${baseUrl}/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=vi`)
      ]);

      if (!currentRes.ok || !forecastRes.ok) {
        throw new Error('Không thể tải dữ liệu thời tiết');
      }

      const [currentData, airData, forecastData] = await Promise.all([
        currentRes.json(),
        airRes.json(),
        forecastRes.json()
      ]);

      setCurrentWeather(currentData);
      setAirPollution(airData);
      setForecast(forecastData);
    } catch (error: any) {
      Alert.alert('Lỗi', error.message || 'Có lỗi xảy ra khi tải dữ liệu chi tiết.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.errorContainer, { backgroundColor: '#121212' }]}>
        <ActivityIndicator size="large" color="#fff" />
        <Text style={{ color: '#fff', marginTop: 10 }}>Đang tải dữ liệu chi tiết...</Text>
      </View>
    );
  }

  if (!currentWeather) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Không có dữ liệu thời tiết.</Text>
      </View>
    );
  }

  // --- Process Section 3: Air Pollution ---
  const aqiIndex = airPollution?.list?.[0]?.main?.aqi;
  const aqiLabels = ['', 'Tốt (Good)', 'Khá (Fair)', 'TB (Moderate)', 'Kém (Poor)', 'Rất kém (Very Poor)'];
  const aqiColors = ['', '#00e400', '#ffff00', '#ff7e00', '#ff0000', '#8f3f97'];
  const aqiComponents = airPollution?.list?.[0]?.components || {};

  // --- Process Section 4: Hourly Forecast ---
  const hourlyData = forecast?.list?.slice(0, 8) || [];

  // --- Process Section 5: Daily Forecast ---
  const dailyMap = new Map();
  if (forecast?.list) {
    forecast.list.forEach((item: any) => {
      const dateStr = item.dt_txt.split(' ')[0]; // YYYY-MM-DD
      if (!dailyMap.has(dateStr)) {
        dailyMap.set(dateStr, {
          dateStr,
          minTemp: item.main.temp_min,
          maxTemp: item.main.temp_max,
          icon: item.weather[0].icon.replace('n', 'd'), // Dùng icon ban ngày cho tổng quát
          description: item.weather[0].description,
          pop: item.pop
        });
      } else {
        const existing = dailyMap.get(dateStr);
        existing.minTemp = Math.min(existing.minTemp, item.main.temp_min);
        existing.maxTemp = Math.max(existing.maxTemp, item.main.temp_max);
        existing.pop = Math.max(existing.pop, item.pop);
      }
    });
  }
  const dailyData = Array.from(dailyMap.values()).slice(0, 5); // Lấy 5 ngày

  // Format sunrise / sunset
  const formatTime = (timestamp: number) => {
    const d = new Date(timestamp * 1000);
    return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
  };

  return (
    <ImageBackground 
      source={{ uri: 'https://images.unsplash.com/photo-1516912481808-3406841bd33c?q=80&w=1544&auto=format&fit=crop' }} 
      style={styles.background}
      blurRadius={10}
    >
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        
        {/* SECTION 1: Tổng quan */}
        <View style={styles.sectionOverview}>
          <Text style={styles.cityName}>{name || currentWeather.name}</Text>
          <Text style={styles.countryName}>{currentWeather.sys.country}</Text>
          <Text style={styles.mainTemp}>{Math.round(currentWeather.main.temp)}°</Text>
          <Text style={styles.description}>{currentWeather.weather[0].description}</Text>
          <View style={styles.hlContainer}>
            <Text style={styles.hlText}>H: {Math.round(currentWeather.main.temp_max)}°  L: {Math.round(currentWeather.main.temp_min)}°</Text>
          </View>
        </View>

        {/* SECTION 4: Dự báo theo giờ (Mang lên trên cho tiện theo dõi) */}
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionTitle}>Dự báo hôm nay</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {hourlyData.map((item: any, index: number) => {
              const time = formatTime(item.dt);
              return (
                <ForecastItem 
                  key={index}
                  time={time}
                  icon={item.weather[0].icon}
                  temp={item.main.temp}
                  pop={item.pop}
                />
              );
            })}
          </ScrollView>
        </View>

        {/* SECTION 5: Dự báo 5 ngày */}
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionTitle}>Dự báo 5 ngày tới</Text>
          {dailyData.map((day: any, index: number) => {
            // Định dạng ngày
            const dateObj = new Date(day.dateStr);
            const dayNames = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
            const isToday = new Date().toDateString() === dateObj.toDateString();
            const dayNameStr = isToday ? 'Hôm nay' : dayNames[dateObj.getDay()];

            return (
              <DailyForecastItem 
                key={index}
                dayName={dayNameStr}
                icon={day.icon}
                minTemp={day.minTemp}
                maxTemp={day.maxTemp}
                pop={day.pop}
                description={day.description}
              />
            );
          })}
        </View>

        {/* SECTION 2: Thông số chi tiết */}
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionTitle}>Chi tiết thời tiết</Text>
          <View style={styles.detailsGrid}>
            <View style={styles.detailBox}>
              <Text style={styles.detailLabel}>Cảm giác thực</Text>
              <Text style={styles.detailValue}>{Math.round(currentWeather.main.feels_like)}°</Text>
            </View>
            <View style={styles.detailBox}>
              <Text style={styles.detailLabel}>Độ ẩm</Text>
              <Text style={styles.detailValue}>{currentWeather.main.humidity}%</Text>
            </View>
            <View style={styles.detailBox}>
              <Text style={styles.detailLabel}>Tốc độ gió</Text>
              <Text style={styles.detailValue}>{currentWeather.wind.speed} m/s</Text>
            </View>
            <View style={styles.detailBox}>
              <Text style={styles.detailLabel}>Áp suất</Text>
              <Text style={styles.detailValue}>{currentWeather.main.pressure} hPa</Text>
            </View>
            <View style={styles.detailBox}>
              <Text style={styles.detailLabel}>Tầm nhìn</Text>
              <Text style={styles.detailValue}>{(currentWeather.visibility / 1000).toFixed(1)} km</Text>
            </View>
            <View style={styles.detailBox}>
              <Text style={styles.detailLabel}>Mây</Text>
              <Text style={styles.detailValue}>{currentWeather.clouds.all}%</Text>
            </View>
            <View style={styles.detailBox}>
              <Text style={styles.detailLabel}>MT mọc</Text>
              <Text style={styles.detailValue}>{formatTime(currentWeather.sys.sunrise)}</Text>
            </View>
            <View style={styles.detailBox}>
              <Text style={styles.detailLabel}>MT lặn</Text>
              <Text style={styles.detailValue}>{formatTime(currentWeather.sys.sunset)}</Text>
            </View>
          </View>
        </View>

        {/* SECTION 3: Chất lượng không khí (Air Pollution) */}
        {aqiIndex && (
          <View style={styles.sectionBlock}>
            <Text style={styles.sectionTitle}>Chất lượng không khí (AQI)</Text>
            <View style={styles.aqiHeader}>
              <Text style={styles.aqiValue}>{aqiIndex}</Text>
              <Text style={[styles.aqiLabel, { color: aqiColors[aqiIndex] }]}>{aqiLabels[aqiIndex]}</Text>
            </View>
            <View style={styles.detailsGrid}>
              <View style={styles.detailBoxMini}>
                <Text style={styles.detailLabel}>PM2.5</Text>
                <Text style={styles.detailValueMini}>{aqiComponents.pm2_5}</Text>
              </View>
              <View style={styles.detailBoxMini}>
                <Text style={styles.detailLabel}>PM10</Text>
                <Text style={styles.detailValueMini}>{aqiComponents.pm10}</Text>
              </View>
              <View style={styles.detailBoxMini}>
                <Text style={styles.detailLabel}>NO2</Text>
                <Text style={styles.detailValueMini}>{aqiComponents.no2}</Text>
              </View>
              <View style={styles.detailBoxMini}>
                <Text style={styles.detailLabel}>O3</Text>
                <Text style={styles.detailValueMini}>{aqiComponents.o3}</Text>
              </View>
              <View style={styles.detailBoxMini}>
                <Text style={styles.detailLabel}>CO</Text>
                <Text style={styles.detailValueMini}>{aqiComponents.co}</Text>
              </View>
              <View style={styles.detailBoxMini}>
                <Text style={styles.detailLabel}>SO2</Text>
                <Text style={styles.detailValueMini}>{aqiComponents.so2}</Text>
              </View>
            </View>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1, width: '100%', height: '100%' },
  container: {
    padding: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1e1e1e',
  },
  errorText: { color: '#ff4d4d', fontSize: 18 },
  
  // Section 1
  sectionOverview: {
    alignItems: 'center',
    marginVertical: 30,
  },
  cityName: { fontSize: 40, fontWeight: 'bold', color: '#fff' },
  countryName: { fontSize: 18, color: '#ccc', marginBottom: 10 },
  mainTemp: { fontSize: 80, fontWeight: '200', color: '#fff' },
  description: { fontSize: 24, color: '#fff', textTransform: 'capitalize', marginBottom: 5 },
  hlContainer: { flexDirection: 'row' },
  hlText: { fontSize: 18, color: '#fff', fontWeight: '500' },

  // Sections Common
  sectionBlock: {
    backgroundColor: 'rgba(30, 30, 30, 0.4)',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 16,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 15,
    fontWeight: 'bold',
  },

  // Details Grid
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  detailBox: {
    width: '48%',
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 15,
    borderRadius: 15,
    marginBottom: 15,
  },
  detailLabel: { color: '#ccc', fontSize: 14, marginBottom: 5 },
  detailValue: { color: '#fff', fontSize: 20, fontWeight: 'bold' },

  // AQI
  aqiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  aqiValue: { fontSize: 36, fontWeight: 'bold', color: '#fff', marginRight: 15 },
  aqiLabel: { fontSize: 24, fontWeight: 'bold' },
  detailBoxMini: {
    width: '31%',
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 10,
    borderRadius: 10,
    marginBottom: 10,
    alignItems: 'center',
  },
  detailValueMini: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
