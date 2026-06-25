import { Star } from 'lucide-react';
import './ReviewCard.css';

const ReviewCard = ({ review }) => {
  return (
    <div className="card review-card">
      <div className="d-flex justify-between mb-sm">
        <h4 className="font-semibold">{review.user?.name || 'Anonymous'}</h4>
        <div className="d-flex text-warning">
          {[...Array(5)].map((_, i) => (
            <Star 
              key={i} 
              size={16} 
              fill={i < review.rating ? "currentColor" : "none"} 
              color={i < review.rating ? "currentColor" : "var(--color-border)"}
            />
          ))}
        </div>
      </div>
      <p className="text-muted text-sm mb-sm">
        {new Date(review.createdAt).toLocaleDateString()}
      </p>
      <p className="review-comment">
        "{review.comment}"
      </p>
    </div>
  );
};

export default ReviewCard;
