import React, { useState, useEffect } from 'react';
import { StyleSheet, View, TextInput, TouchableOpacity, Text, Alert, Keyboard, ImageBackground, FlatList, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import WeatherCard, { WeatherData } from '@/components/WeatherCard';
import Loading from '@/components/Loading';

type LocationSuggestion = {
  name: string;
  lat: number;
  lon: number;
  country: string;
  state?: string;
};

export default function HomeScreen() {
  const [city, setCity] = useState('');
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [isSearchingGeo, setIsSearchingGeo] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [loadingWeather, setLoadingWeather] = useState(false);
  
  // Lưu tọa độ đã chọn
  const [selectedLocation, setSelectedLocation] = useState<{lat: number, lon: number, name: string} | null>(null);
  
  const router = useRouter();
  const apiKey = process.env.EXPO_PUBLIC_WEATHER_API_KEY;
  const baseUrl = process.env.EXPO_PUBLIC_WEATHER_API_URL;

  // Debounce tìm kiếm gợi ý
  useEffect(() => {
    if (city.trim().length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const timer = setTimeout(async () => {
      fetchGeoSuggestions(city.trim());
    }, 600); // 600ms debounce

    return () => clearTimeout(timer);
  }, [city]);

  const fetchGeoSuggestions = async (query: string) => {
    setIsSearchingGeo(true);
    try {
      const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(query)}&limit=5&appid=${apiKey}`;
      const response = await fetch(geoUrl);
      if (response.ok) {
        const data = await response.json();
        setSuggestions(data);
        setShowSuggestions(true);
      }
    } catch (error) {
      console.log('Geo fetch error:', error);
    } finally {
      setIsSearchingGeo(false);
    }
  };

  const handleSelectSuggestion = (item: LocationSuggestion) => {
    setCity(item.name);
    setShowSuggestions(false);
    Keyboard.dismiss();
    fetchCurrentWeather(item.lat, item.lon, item.name);
  };

  const handleSearchSubmit = () => {
    if (suggestions.length > 0) {
      handleSelectSuggestion(suggestions[0]);
    } else if (city.trim()) {
      // Fallback
      fetchGeoSuggestions(city.trim()).then(() => {
        if (suggestions.length > 0) handleSelectSuggestion(suggestions[0]);
      });
    }
  };

  const fetchCurrentWeather = async (lat: number, lon: number, locationName: string) => {
    setLoadingWeather(true);
    setWeatherData(null);
    setSelectedLocation({ lat, lon, name: locationName });

    try {
      const response = await fetch(`${baseUrl}/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=vi`);
      
      if (!response.ok) {
        throw new Error('Lỗi khi lấy dữ liệu thời tiết');
      }

      const data = await response.json();
      // Ghi đè tên trả về từ API (thường bị ra tên phường/trạm thời tiết) bằng tên chính xác từ Geocoding
      data.name = locationName; 
      setWeatherData(data);
    } catch (error: any) {
      Alert.alert('Thông báo', error.message || 'Lỗi kết nối Internet. Vui lòng thử lại sau.');
    } finally {
      setLoadingWeather(false);
    }
  };

  const handleCardPress = () => {
    if (selectedLocation) {
      router.push({
        pathname: '/detail',
        params: { 
          lat: selectedLocation.lat.toString(), 
          lon: selectedLocation.lon.toString(),
          name: selectedLocation.name
        }
      });
    }
  };

  return (
    <ImageBackground 
      source={{ uri: 'https://images.unsplash.com/photo-1516912481808-3406841bd33c?q=80&w=1544&auto=format&fit=crop' }} 
      style={styles.background}
      blurRadius={10}
    >
      <View style={styles.container}>
        <Text style={styles.title}>Weather App</Text>
        
        <View style={styles.searchSection}>
          <View style={styles.searchRow}>
            <TextInput
              style={styles.input}
              placeholder="Nhập tên thành phố..."
              placeholderTextColor="#ccc"
              value={city}
              onChangeText={setCity}
              onSubmitEditing={handleSearchSubmit}
              onFocus={() => { if(suggestions.length > 0) setShowSuggestions(true); }}
            />
            {isSearchingGeo ? (
              <View style={styles.geoLoading}>
                <ActivityIndicator color="#fff" />
              </View>
            ) : null}
            <TouchableOpacity style={styles.button} onPress={handleSearchSubmit}>
              <Text style={styles.buttonText}>Tìm</Text>
            </TouchableOpacity>
          </View>

          {/* Geo Suggestions Dropdown */}
          {showSuggestions && suggestions.length > 0 && (
            <View style={styles.suggestionsContainer}>
              <FlatList
                data={suggestions}
                keyExtractor={(item, index) => `${item.lat}-${item.lon}-${index}`}
                renderItem={({ item }) => (
                  <TouchableOpacity 
                    style={styles.suggestionItem}
                    onPress={() => handleSelectSuggestion(item)}
                  >
                    <Text style={styles.suggestionText}>
                      {item.name} {item.state ? `- ${item.state}` : ''} ({item.country})
                    </Text>
                  </TouchableOpacity>
                )}
                keyboardShouldPersistTaps="handled"
                style={{ maxHeight: 200 }}
              />
            </View>
          )}
        </View>

        {loadingWeather && <Loading />}

        {weatherData && !loadingWeather && (
          <WeatherCard data={weatherData} onPress={handleCardPress} />
        )}
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1, width: '100%', height: '100%' },
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingTop: 80,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 30,
  },
  searchSection: {
    zIndex: 10,
    marginBottom: 20,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    height: 55,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderTopLeftRadius: 15,
    borderBottomLeftRadius: 15,
    paddingHorizontal: 20,
    color: '#fff',
    fontSize: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
    borderRightWidth: 0,
  },
  geoLoading: {
    position: 'absolute',
    right: 80,
  },
  button: {
    height: 55,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    borderTopRightRadius: 15,
    borderBottomRightRadius: 15,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
  },
  suggestionsContainer: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(30, 30, 30, 0.95)',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
  },
  suggestionItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  suggestionText: {
    color: '#fff',
    fontSize: 16,
  }
});
