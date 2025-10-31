class Feedback < ApplicationRecord
  belongs_to :user, optional: true
  validates :category, :description, :urgency, :name, presence: true
end
