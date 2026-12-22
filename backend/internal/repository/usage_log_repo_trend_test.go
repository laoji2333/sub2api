package repository

import (
	"testing"
	"time"

	"github.com/Wei-Shaw/sub2api/internal/pkg/timezone"
	"github.com/stretchr/testify/require"
)

func TestUsageTrendWholeBuckets(t *testing.T) {
	start := time.Date(2026, 12, 22, 0, 0, 0, 0, timezone.Location())
	end := start.AddDate(0, 0, 1)
	require.True(t, coversWholeTrendBuckets(start, end, "day"))
	require.True(t, coversWholeTrendBuckets(start.Add(time.Hour), end, "hour"))
	require.False(t, coversWholeTrendBuckets(start.Add(time.Hour), end, "day"))
	require.False(t, coversWholeTrendBuckets(start.Add(time.Minute), end, "hour"))
	require.False(t, coversWholeTrendBuckets(start, end.Add(-time.Minute), "hour"))
}
