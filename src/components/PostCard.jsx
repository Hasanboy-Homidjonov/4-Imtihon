import { useState } from 'react';
import { Link } from 'react-router-dom';
import calendarIcon from '../assets/figma/calendar.svg';
import readMoreArrow from '../assets/figma/read-more-arrow.svg';
import fallbackPostImg from '../assets/figma/fallback-post.png';
import { buildExcerpt, formatCardDate } from '../utils/formatters';

export default function PostCard({ post }) {
  const [imgSrc, setImgSrc] = useState(post?.image || fallbackPostImg);

  const excerpt = buildExcerpt(post?.excerpt, post?.content);

  return (
    <Link to={`/posts/${post.id}`} className="post-card">
      <div className="post-card-media">
        <img
          src={imgSrc || fallbackPostImg}
          alt={post.title}
          className="post-card-img"
          loading="lazy"
          onError={() => setImgSrc(fallbackPostImg)}
        />
        {post.category && (
          <span className="post-card-badge">{post.category}</span>
        )}
      </div>

      <div className="post-card-body">
        <div className="post-card-date">
          <img src={calendarIcon} alt="" />
          <span>{formatCardDate(post.createdAt)}</span>
        </div>

        <h3 className="post-card-title">{post.title}</h3>

        <p className="post-card-excerpt">{excerpt}</p>

        <div className="post-card-more">
          <span>Read more</span>
          <img src={readMoreArrow} alt="" />
        </div>
      </div>
    </Link>
  );
}
