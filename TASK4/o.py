import cv2
import numpy as np
from ultralytics import YOLO
from sort import Sort

# Load YOLOv8 pre-trained model
model = YOLO("yolov8n.pt")

# Initialize SORT tracker
tracker = Sort(max_age=20, min_hits=3, iou_threshold=0.3)

# Open webcam (0) or video file ("video.mp4")
cap = cv2.VideoCapture(0)

while True:
    ret, frame = cap.read()
    
    if not ret:
        break

    # Run YOLO object detection
    results = model(frame, stream=True)

    detections = []

    for result in results:
        for box in result.boxes:
            x1, y1, x2, y2 = box.xyxy[0]
            conf = box.conf[0]

            if conf > 0.5:
                detections.append([
                    int(x1), int(y1),
                    int(x2), int(y2),
                    float(conf)
                ])

    detections = np.array(detections)

    # Apply SORT tracking
    if len(detections) > 0:
        tracked_objects = tracker.update(detections)
    else:
        tracked_objects = np.empty((0, 5))

    # Draw bounding boxes and tracking IDs
    for obj in tracked_objects:
        x1, y1, x2, y2, track_id = map(int, obj)
        cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 255, 0), 2)
        cv2.putText(frame, f"ID {track_id}",
                    (x1, y1 - 10),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.8, (255, 0, 0), 2)

    cv2.imshow("Object Detection & Tracking", frame)

    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()
