import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect } from 'react';
import FeatherIcon from 'react-native-vector-icons/Feather';
import changeNavigationBarColor from 'react-native-navigation-bar-color';
import * as NavigationBar from 'expo-navigation-bar';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Pressable,
  Linking
} from 'react-native';

export default function CalendarApp() {
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [markedDates, setMarkedDates] = useState<Record<string, boolean>>({});
  const [darkMode, setDarkMode] = useState<boolean>(true);

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const getDateKey = (date: Date): string => {
    return date.toISOString().split('T')[0];
  };

  useEffect(() => {
    const loadData = async () => {
      const storedDates = await AsyncStorage.getItem('markedDates');
      const storedMode = await AsyncStorage.getItem('darkMode');
      if (storedDates) setMarkedDates(JSON.parse(storedDates));
      if (storedMode !== null) setDarkMode(storedMode === 'true');
    };
    loadData();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem('markedDates', JSON.stringify(markedDates));
  }, [markedDates]);

  useEffect(() => {
    AsyncStorage.setItem('darkMode', String(darkMode));
  }, [darkMode]);

  useEffect(() => {
    changeNavigationBarColor(darkMode ? '#000000' : '#ffffff', !darkMode);
  }, [darkMode]);

  useEffect(() => {
    NavigationBar.setBackgroundColorAsync(darkMode ? '#000000' : '#ffffff');
    NavigationBar.setButtonStyleAsync(darkMode ? 'light' : 'dark');
  }, [darkMode]);

  const handleDayClick = (date: Date): void => {
    const dateStr = getDateKey(date);
    setMarkedDates((prev) => ({
      ...prev,
      [dateStr]: !prev[dateStr],
    }));
  };

  const generateCalendarMatrix = (month: number, year: number): (Date | null)[][] => {
    const weeks: (Date | null)[][] = [];
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days: (Date | null)[] = [];

    for (let i = 0; i < firstDay; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    while (days.length < 42) {
      days.push(null);
    }
    for (let i = 0; i < 42; i += 7) {
      weeks.push(days.slice(i, i + 7));
    }
    return weeks;
  };

  const isToday = (date: Date): boolean => {
    const today = new Date();
    return (
      date.getFullYear() === today.getFullYear() &&
      date.getMonth() === today.getMonth() &&
      date.getDate() === today.getDate()
    );
  };

  const renderMonth = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const weeks = generateCalendarMatrix(month, year);

    return (
      <View style={{ marginBottom: 20 }}>
        <View style={styles.weekRow}>
          {daysOfWeek.map(day => (
            <Text key={day} style={[
              styles.weekDay,
              { color: darkMode ? '#ccc' : '#333' }
            ]}>
              {day}
            </Text>
          ))}
        </View>

        {weeks.map((week, i) => (
          <View key={i} style={styles.weekRow}>
            {week.map((date, index) => {
              const dateStr = date ? getDateKey(date) : '';
              return (
                <TouchableOpacity
                  key={index}
                  disabled={!date}
                  onPress={() => date && handleDayClick(date)}
                  style={[
                    styles.dateCell,
                    {
                      borderColor: date && isToday(date)
                        ? 'lightgrey'
                        : (darkMode ? '#444' : '#ccc'),
                    },
                  ]}
                >
                  {date && (
                    <>
                      <Text style={{
                        fontSize: 20,
                        color: darkMode ? '#ccc' : '#333',
                      }}>
                        {date.getDate()}
                      </Text>
                      {markedDates[dateStr] && (
                        <FeatherIcon
                          name="x"
                          size={35}
                          color="red"
                          style={{ position: 'absolute' }}
                        />
                      )}
                    </>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </View>
    );
  };

  const markedCount = Object.values(markedDates).filter(Boolean).length;

  return (
    <View style={{ flex: 1, backgroundColor: darkMode ? '#000' : '#fff' }}>
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <View style={{ alignItems: 'center', marginTop: 35 }}>
          <Text style={{
            fontSize: 25,
            fontWeight: 'bold',
            color: darkMode ? '#fff' : '#000',
            marginBottom: 8,
          }}>
            CALENDAR
          </Text>
          <Text style={{ marginBottom: 10, color: darkMode ? '#ccc' : '#444' }}>
            Marked: {markedCount}
          </Text>

          <View style={{ flexDirection: 'row', marginBottom: 14 }}>
            <TouchableOpacity
              onPress={() => setMarkedDates({})}
              style={{
                backgroundColor: darkMode ? '#222' : '#ddd',
                paddingHorizontal: 16,
                paddingVertical: 8,
                borderRadius: 8,
                marginRight: 8,
              }}
            >
              <Text style={{ color: darkMode ? '#fff' : '#000' }}>CLEAR</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setDarkMode(!darkMode)}
              style={{
                backgroundColor: darkMode ? '#333' : '#ddd',
                padding: 8,
                borderRadius: 8,
              }}
            >
              <FeatherIcon
                name={darkMode ? 'sun' : 'moon'}
                size={20}
                color={darkMode ? 'yellow' : 'orange'}
              />
            </TouchableOpacity>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
            <TouchableOpacity
              onPress={() => setCurrentMonth(
                new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1)
              )}
              style={styles.navButton}
            >
              <Text style={{ fontSize: 22 }}>{'<'}</Text>
            </TouchableOpacity>

            <Text style={{
              fontSize: 25,
              fontWeight: 'bold',
              marginHorizontal: 22,
              color: darkMode ? '#fff' : '#000'
            }}>
              {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
            </Text>

            <TouchableOpacity
              onPress={() => setCurrentMonth(
                new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1)
              )}
              style={styles.navButton}
            >
              <Text style={{ fontSize: 22 }}>{'>'}</Text>
            </TouchableOpacity>
          </View>

          {renderMonth()}
        </View>
        <View style={{ alignItems: 'center', marginTop: 30, marginBottom: 60 }}>
        <Pressable onPress={() => Linking.openURL('https://www.instagram.com/nizam.2k4?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==')}>
        <Text style={{ color: '#4EA5D9'}}>
          Developed by SNSPACE
        </Text>
        </Pressable>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  navButton: {
    padding: 10,
    backgroundColor: '#ccc',
    borderRadius: 20,
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  weekDay: {
    width: `${100 / 7}%`,
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: 15,
  },
  dateCell: {
    width: `${100 / 7}%`,
    aspectRatio: 0.9,
    borderWidth: 1,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
});
