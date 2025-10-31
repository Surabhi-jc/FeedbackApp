Rails.application.routes.draw do
  get "home/index"
  # Define your application routes per the DSL in https://guides.rubyonrails.org/routing.html

  # Reveal health status on /up that returns 200 if the app boots with no exceptions, otherwise 500.
  # Can be used by load balancers and uptime monitors to verify that the app is live.
  get "up" => "rails/health#show", as: :rails_health_check

  # Render dynamic PWA files from app/views/pwa/* (remember to link manifest in application.html.erb)
  # get "manifest" => "rails/pwa#manifest", as: :pwa_manifest
  # get "service-worker" => "rails/pwa#service_worker", as: :pwa_service_worker

  # Defines the root path route ("/")
  # root "posts#index"

  post '/send_otp', to: 'api/sessions#send_otp'
  post '/verify_otp', to: 'api/sessions#verify_otp'
  post "/feedbacks", to: "feedbacks#create"
  get "/admin/feedbacks_overview", to: "admin#feedbacks_overview"
  patch "/admin/feedbacks/:id/toggle_status", to: "admin#toggle_status"
  get "/admin/export_feedbacks", to: "admin#export_feedbacks"



  root to: "home#index"
  get "*path", to: "home#index", constraints: ->(req) do
    !req.xhr? && req.format.html?
  end
end
