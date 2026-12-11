from datetime import datetime, time, date, timedelta


WORKDAY_START_TIME = time(9, 5)   # 9:05 AM
WORKDAY_END_TIME = time(18, 30)   # 6:30 PM
TOTAL_WORKDAY_MINUTES = 565       # 9 hours 25 minutes


def time_to_minutes(t):
    """Converts a datetime.time or string HH:MM / HH:MM:SS into minutes from midnight."""
    if t is None:
        return 0
    if isinstance(t, str):
        parts = t.strip().split(':')
        h = int(parts[0])
        m = int(parts[1]) if len(parts) > 1 else 0
        return h * 60 + m
    return t.hour * 60 + t.minute


def minutes_to_hhmm(minutes):
    """Converts minutes to a clean 'Xh Ym' or 'Xm' display string."""
    if minutes is None:
        return "0m"
    sign = "-" if minutes < 0 else ""
    minutes = abs(int(minutes))
    h = minutes // 60
    m = minutes % 60
    if h > 0 and m > 0:
        return f"{sign}{h}h {m}m"
    elif h > 0:
        return f"{sign}{h}h"
    else:
        return f"{sign}{m}m"


def minutes_to_time_str(minutes):
    """Converts minutes into 'HH:MM' string."""
    h = (minutes // 60) % 24
    m = minutes % 60
    return f"{h:02d}:{m:02d}"


def calculate_duration_minutes(start_time, end_time):
    """
    Calculates duration in minutes between start_time and end_time.
    Supports overnight tasks if end_time < start_time (adds 24 hours).
    """
    if not start_time or not end_time:
        return 0
    start_min = time_to_minutes(start_time)
    end_min = time_to_minutes(end_time)

    if end_min >= start_min:
        return end_min - start_min
    else:
        # Crosses midnight
        return (24 * 60 - start_min) + end_min


def detect_overlaps(entries):
    """
    Given an iterable of WorklogEntry objects or dicts with start_time, end_time, tasks,
    detects any overlapping time intervals for the same day.
    Returns a list of human-readable warning strings.
    """
    intervals = []
    for entry in entries:
        st = getattr(entry, 'start_time', None) if not isinstance(entry, dict) else entry.get('start_time')
        et = getattr(entry, 'end_time', None) if not isinstance(entry, dict) else entry.get('end_time')
        task_name = getattr(entry, 'tasks', '') if not isinstance(entry, dict) else entry.get('tasks', '')
        entry_id = getattr(entry, 'id', None) if not isinstance(entry, dict) else entry.get('id')

        if st and et:
            s_min = time_to_minutes(st)
            e_min = time_to_minutes(et)
            if e_min < s_min:
                e_min += 24 * 60  # overnight
            intervals.append({
                'id': entry_id,
                'task': task_name,
                'start_min': s_min,
                'end_min': e_min,
                'start_str': st.strftime('%H:%M') if hasattr(st, 'strftime') else str(st)[:5],
                'end_str': et.strftime('%H:%M') if hasattr(et, 'strftime') else str(et)[:5],
            })

    overlaps = []
    n = len(intervals)
    for i in range(n):
        for j in range(i + 1, n):
            a = intervals[i]
            b = intervals[j]
            # Two intervals [s1, e1] and [s2, e2] overlap if max(s1, s2) < min(e1, e2)
            if max(a['start_min'], b['start_min']) < min(a['end_min'], b['end_min']):
                overlaps.append({
                    'entry1_id': a['id'],
                    'entry2_id': b['id'],
                    'task1': a['task'],
                    'task2': b['task'],
                    'message': f"Time overlap detected: '{a['task']}' ({a['start_str']}-{a['end_str']}) overlaps with '{b['task']}' ({b['start_str']}-{b['end_str']})."
                })
    return overlaps


def calculate_union_working_time(entries, exclude_breaks=True):
    """
    Calculates total productive working minutes by taking the union of intervals.
    Overlapping periods between multiple tasks are merged and NOT double-counted.
    Optionally excludes break entries.
    """
    intervals = []
    manual_total_for_entries_without_times = 0

    for entry in entries:
        is_break = getattr(entry, 'is_break', False) if not isinstance(entry, dict) else entry.get('is_break', False)
        if exclude_breaks and is_break:
            continue

        st = getattr(entry, 'start_time', None) if not isinstance(entry, dict) else entry.get('start_time')
        et = getattr(entry, 'end_time', None) if not isinstance(entry, dict) else entry.get('end_time')
        actual_min = getattr(entry, 'total_actual_time', 0) if not isinstance(entry, dict) else entry.get('total_actual_time', 0)

        if st and et:
            s_min = time_to_minutes(st)
            e_min = time_to_minutes(et)
            if e_min < s_min:
                e_min += 24 * 60
            intervals.append([s_min, e_min])
        else:
            # If no start/end time provided, add recorded actual minutes directly
            manual_total_for_entries_without_times += (actual_min or 0)

    if not intervals:
        return manual_total_for_entries_without_times

    # Merge overlapping intervals
    intervals.sort(key=lambda x: x[0])
    merged = [intervals[0]]
    for current in intervals[1:]:
        prev = merged[-1]
        if current[0] < prev[1]:  # overlap or contiguous
            prev[1] = max(prev[1], current[1])
        else:
            merged.append(current)

    union_minutes = sum(interval[1] - interval[0] for interval in merged)
    return union_minutes + manual_total_for_entries_without_times


def get_remaining_workday_minutes(current_time=None):
    """
    Returns the remaining minutes in the 9:05 AM to 6:30 PM workday.
    Does not automatically mark workday completed.
    """
    if current_time is None:
        now = datetime.now()
        current_time = now.time()

    cur_min = time_to_minutes(current_time)
    end_min = time_to_minutes(WORKDAY_END_TIME)
    start_min = time_to_minutes(WORKDAY_START_TIME)

    if cur_min < start_min:
        return TOTAL_WORKDAY_MINUTES
    elif cur_min >= end_min:
        return 0
    else:
        return end_min - cur_min
