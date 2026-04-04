import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  ScrollView
} from 'react-native';

const SimpleBarChart = ({ data, maxValue, height = 200, barColor = '#3b82f6' }) => {
  const screenWidth = Dimensions.get('window').width;
  const chartWidth = screenWidth - 48;
  const barWidth = (chartWidth - 20) / Math.max(data.length, 1);
  const maxBarHeight = height - 40;

  if (!data || data.length === 0) {
    return (
      <View style={[styles.container, { height }]}>
        <Text style={styles.noData}>No data available</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { height }]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.chartContainer}>
          {data.map((item, idx) => {
            const barHeight = (item.value / maxValue) * maxBarHeight;
            return (
              <View key={idx} style={[styles.barWrapper, { width: barWidth }]}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: barHeight,
                      backgroundColor: item.color || barColor
                    }
                  ]}
                />
                <Text
                  style={styles.barLabel}
                  numberOfLines={1}
                >
                  {item.label}
                </Text>
                <Text style={styles.barValue}>₹{item.value.toFixed(0)}</Text>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8
  },
  chartContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8
  },
  barWrapper: {
    alignItems: 'center'
  },
  bar: {
    borderRadius: 4,
    minHeight: 20
  },
  barLabel: {
    fontSize: 10,
    color: '#6b7280',
    marginTop: 8,
    maxWidth: '100%'
  },
  barValue: {
    fontSize: 9,
    color: '#374151',
    fontWeight: '600',
    marginTop: 2
  },
  noData: {
    textAlign: 'center',
    color: '#9ca3af',
    fontSize: 14
  }
});

export default SimpleBarChart;
