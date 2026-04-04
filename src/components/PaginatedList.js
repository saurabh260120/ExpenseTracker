import React from 'react';
import { View, StyleSheet, FlatList, Text } from 'react-native';

/**
 * Paginated FlatList wrapper that automatically loads more items when user scrolls near the end
 */
const PaginatedList = ({
  data,
  renderItem,
  onLoadMore,
  loading,
  hasMore,
  pageSize = 20,
  ...props
}) => {
  const handleEndReached = () => {
    if (!loading && hasMore) {
      onLoadMore();
    }
  };

  return (
    <FlatList
      {...props}
      data={data}
      renderItem={renderItem}
      onEndReached={handleEndReached}
      onEndReachedThreshold={0.5}
      ListFooterComponent={
        loading ? (
          <View style={styles.loadingFooter}>
            <Text style={styles.loadingText}>Loading more...</Text>
          </View>
        ) : hasMore ? (
          <View style={styles.loadMoreFooter}>
            <Text style={styles.loadMoreText}>Scroll to load more</Text>
          </View>
        ) : (
          <View style={styles.endFooter}>
            <Text style={styles.endText}>No more items</Text>
          </View>
        )
      }
    />
  );
};

const styles = StyleSheet.create({
  loadingFooter: {
    paddingVertical: 16,
    alignItems: 'center'
  },
  loadingText: {
    fontSize: 12,
    color: '#9ca3af'
  },
  loadMoreFooter: {
    paddingVertical: 12,
    alignItems: 'center'
  },
  loadMoreText: {
    fontSize: 12,
    color: '#6b7280'
  },
  endFooter: {
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 24
  },
  endText: {
    fontSize: 12,
    color: '#9ca3af',
    fontStyle: 'italic'
  }
});

export default PaginatedList;
